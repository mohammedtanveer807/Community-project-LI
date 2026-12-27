package com.inventory.service;

import com.inventory.entity.Product;
import com.inventory.entity.Sale;
import com.inventory.entity.SaleItem;
import com.inventory.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProductRepository productRepository;
    private final SaleRepository saleRepository;
    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final NotificationRepository notificationRepository;

    public Map<String, Object> getSummary(LocalDate startDate, LocalDate endDate) {
        List<Product> products = productRepository.findByActiveTrueOrderByNameAsc();
        List<Sale> allSales = saleRepository.findAll();

        BigDecimal inventoryValue = products.stream()
                .map(p -> p.getPurchasePrice().multiply(BigDecimal.valueOf(p.getCurrentStock())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long lowStockCount = products.stream()
                .filter(p -> p.getCurrentStock() > 0 && p.getCurrentStock() <= p.getMinStockLevel())
                .count();
        long outOfStockCount = products.stream()
                .filter(p -> p.getCurrentStock() == 0)
                .count();

        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);
        ZoneId zone = ZoneId.systemDefault();

        BigDecimal salesToday = allSales.stream()
                .filter(s -> !"CANCELLED".equals(s.getOrderStatus()))
                .filter(s -> s.getSaleDate().atZone(zone).toLocalDate().isEqual(today))
                .map(Sale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal salesMonth = allSales.stream()
                .filter(s -> !"CANCELLED".equals(s.getOrderStatus()))
                .filter(s -> !s.getSaleDate().atZone(zone).toLocalDate().isBefore(monthStart))
                .map(Sale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Sale> filteredSales = allSales.stream()
                .filter(s -> !"CANCELLED".equals(s.getOrderStatus()))
                .filter(s -> {
                    LocalDate d = s.getSaleDate().atZone(zone).toLocalDate();
                    return (startDate == null || !d.isBefore(startDate)) &&
                           (endDate == null || !d.isAfter(endDate));
                })
                .toList();

        BigDecimal totalRevenue = filteredSales.stream()
                .map(Sale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalProfit = filteredSales.stream()
                .map(Sale::getProfitAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalGst = filteredSales.stream()
                .map(Sale::getGstAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalProducts", products.size());
        summary.put("totalInventoryValue", inventoryValue);
        summary.put("totalSalesToday", salesToday);
        summary.put("totalSalesThisMonth", salesMonth);
        summary.put("totalRevenue", totalRevenue);
        summary.put("totalProfit", totalProfit);
        summary.put("totalGst", totalGst);
        summary.put("totalOrders", filteredSales.size());
        summary.put("lowStockProducts", lowStockCount);
        summary.put("outOfStockProducts", outOfStockCount);
        summary.put("totalCustomers", customerRepository.count());
        summary.put("totalSuppliers", supplierRepository.count());
        summary.put("unreadNotifications", notificationRepository.countByIsReadFalseAndResolvedFalse());
        return summary;
    }

    public List<Map<String, Object>> getSalesChart(int days) {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(days - 1L);
        ZoneId zone = ZoneId.systemDefault();
        Instant startInstant = start.atStartOfDay(zone).toInstant();
        Instant endInstant = end.plusDays(1).atStartOfDay(zone).toInstant();

        List<Sale> sales = saleRepository.findBySaleDateBetweenOrderBySaleDateAsc(startInstant, endInstant);
        Map<LocalDate, BigDecimal> revenueByDay = new LinkedHashMap<>();
        Map<LocalDate, BigDecimal> profitByDay = new LinkedHashMap<>();
        Map<LocalDate, Long> ordersByDay = new LinkedHashMap<>();

        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            revenueByDay.put(d, BigDecimal.ZERO);
            profitByDay.put(d, BigDecimal.ZERO);
            ordersByDay.put(d, 0L);
        }

        for (Sale s : sales) {
            if ("CANCELLED".equals(s.getOrderStatus())) continue;
            LocalDate d = s.getSaleDate().atZone(zone).toLocalDate();
            revenueByDay.merge(d, s.getTotalAmount(), BigDecimal::add);
            profitByDay.merge(d, s.getProfitAmount(), BigDecimal::add);
            ordersByDay.merge(d, 1L, Long::sum);
        }

        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM");
        List<Map<String, Object>> result = new ArrayList<>();
        revenueByDay.forEach((date, rev) -> {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("date", date.format(fmt));
            point.put("revenue", rev);
            point.put("profit", profitByDay.get(date));
            point.put("orders", ordersByDay.get(date));
            result.add(point);
        });
        return result;
    }

    public List<Map<String, Object>> getTopProducts(int limit) {
        Map<UUID, Map<String, Object>> agg = new HashMap<>();
        for (Sale s : saleRepository.findAll()) {
            if ("CANCELLED".equals(s.getOrderStatus())) continue;
            for (SaleItem item : s.getItems()) {
                UUID pid = item.getProduct().getId();
                agg.computeIfAbsent(pid, k -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("productId", pid);
                    m.put("name", item.getProductName());
                    m.put("sku", item.getSku());
                    m.put("category", item.getProduct().getCategory().getName());
                    m.put("unitsSold", 0);
                    m.put("revenue", BigDecimal.ZERO);
                    return m;
                });
                Map<String, Object> m = agg.get(pid);
                m.put("unitsSold", (Integer) m.get("unitsSold") + item.getQuantity());
                m.put("revenue", ((BigDecimal) m.get("revenue")).add(item.getTotalAmount()));
            }
        }
        return agg.values().stream()
                .sorted((a, b) -> ((BigDecimal) b.get("revenue")).compareTo((BigDecimal) a.get("revenue")))
                .limit(limit)
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getCategorySales() {
        Map<String, BigDecimal> totals = new LinkedHashMap<>();
        for (Sale s : saleRepository.findAll()) {
            if ("CANCELLED".equals(s.getOrderStatus())) continue;
            for (SaleItem item : s.getItems()) {
                String cat = item.getProduct().getCategory().getName();
                totals.merge(cat, item.getTotalAmount(), BigDecimal::add);
            }
        }
        List<Map<String, Object>> out = new ArrayList<>();
        totals.forEach((k, v) -> out.add(Map.of("category", k, "revenue", v)));
        return out;
    }
}
