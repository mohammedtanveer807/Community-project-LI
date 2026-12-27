package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Purchase;
import com.inventory.entity.Supplier;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.PurchaseRepository;
import com.inventory.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/suppliers")
@RequiredArgsConstructor
public class SupplierController {

    private final SupplierRepository supplierRepository;
    private final PurchaseRepository purchaseRepository;

    @GetMapping
    public ApiResponse<List<Supplier>> list() {
        return ApiResponse.ok(supplierRepository.findByActiveTrueOrderByNameAsc());
    }

    @GetMapping("/{id}/purchases")
    public ApiResponse<List<Purchase>> purchaseHistory(@PathVariable UUID id) {
        return ApiResponse.ok(purchaseRepository.findBySupplierIdOrderByPurchaseDateDesc(id));
    }

    @PostMapping
    public ApiResponse<Supplier> create(@RequestBody Supplier req) {
        req.setActive(true);
        return ApiResponse.ok("Supplier added", supplierRepository.save(req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Supplier> update(@PathVariable UUID id, @RequestBody Supplier req) {
        Supplier s = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found"));
        if (req.getName() != null) s.setName(req.getName());
        if (req.getContactPerson() != null) s.setContactPerson(req.getContactPerson());
        if (req.getPhone() != null) s.setPhone(req.getPhone());
        if (req.getEmail() != null) s.setEmail(req.getEmail());
        if (req.getAddress() != null) s.setAddress(req.getAddress());
        if (req.getCity() != null) s.setCity(req.getCity());
        if (req.getState() != null) s.setState(req.getState());
        if (req.getGstin() != null) s.setGstin(req.getGstin());
        if (req.getPaymentTerms() != null) s.setPaymentTerms(req.getPaymentTerms());
        if (req.getOutstandingBalance() != null) s.setOutstandingBalance(req.getOutstandingBalance());
        return ApiResponse.ok("Supplier updated", supplierRepository.save(s));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        Supplier s = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found"));
        s.setActive(false);
        supplierRepository.save(s);
        return ApiResponse.ok("Supplier deleted", null);
    }
}
