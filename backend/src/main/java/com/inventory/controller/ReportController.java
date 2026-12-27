package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Product;
import com.inventory.entity.Sale;
import com.inventory.entity.SaleItem;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;

    @GetMapping("/sales")
    public ApiResponse<List<Sale>> salesReport() {
        return ApiResponse.ok(saleRepository.findAll());
    }

    @GetMapping("/inventory")
    public ApiResponse<Map<String, Object>> inventoryReport() {
        List<Product> products = productRepository.findByActiveTrueOrderByNameAsc();
        BigDecimal costValue = products.stream()
                .map(p -> p.getPurchasePrice().multiply(BigDecimal.valueOf(p.getCurrentStock())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal retailValue = products.stream()
                .map(p -> p.getSellingPrice().multiply(BigDecimal.valueOf(p.getCurrentStock())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return ApiResponse.ok(Map.of(
                "totalProducts", products.size(),
                "totalCostValue", costValue,
                "totalRetailValue", retailValue,
                "potentialProfit", retailValue.subtract(costValue),
                "lowStock", productRepository.findLowStockProducts(),
                "outOfStock", productRepository.findOutOfStockProducts()
        ));
    }

    @GetMapping("/profit-loss")
    public ApiResponse<Map<String, Object>> profitLoss() {
        List<Sale> sales = saleRepository.findAll().stream()
                .filter(s -> !"CANCELLED".equals(s.getOrderStatus()))
                .toList();
        BigDecimal revenue = sales.stream().map(Sale::getSubtotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal discounts = sales.stream().map(Sale::getDiscountAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal cogs = sales.stream().map(Sale::getCostOfGoods).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal gst = sales.stream().map(Sale::getGstAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal netProfit = revenue.subtract(discounts).subtract(cogs);
        return ApiResponse.ok(Map.of(
                "grossRevenue", revenue,
                "discounts", discounts,
                "netRevenue", revenue.subtract(discounts),
                "costOfGoodsSold", cogs,
                "gstCollected", gst,
                "netProfit", netProfit
        ));
    }

    @GetMapping("/gst")
    public ApiResponse<List<Map<String, Object>>> gstSummary() {
        Map<String, BigDecimal> taxableByRate = new TreeMap<>();
        Map<String, BigDecimal> gstByRate = new TreeMap<>();
        for (Sale s : saleRepository.findAll()) {
            if ("CANCELLED".equals(s.getOrderStatus())) continue;
            for (SaleItem item : s.getItems()) {
                String rate = item.getGstRate().stripTrailingZeros().toPlainString() + "%";
                BigDecimal taxable = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()))
                        .subtract(item.getDiscountAmount());
                taxableByRate.merge(rate, taxable, BigDecimal::add);
                gstByRate.merge(rate, item.getGstAmount(), BigDecimal::add);
            }
        }
        List<Map<String, Object>> rows = new ArrayList<>();
        taxableByRate.forEach((rate, taxable) -> rows.add(Map.of(
                "gstRate", rate,
                "taxableValue", taxable,
                "gstAmount", gstByRate.getOrDefault(rate, BigDecimal.ZERO)
        )));
        return ApiResponse.ok(rows);
    }
}
