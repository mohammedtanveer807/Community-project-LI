package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Customer;
import com.inventory.entity.Sale;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.CustomerRepository;
import com.inventory.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;

    @GetMapping
    public ApiResponse<List<Customer>> list() {
        return ApiResponse.ok(customerRepository.findByActiveTrueOrderByFullNameAsc());
    }

    @GetMapping("/{id}/sales")
    public ApiResponse<List<Sale>> purchaseHistory(@PathVariable UUID id) {
        return ApiResponse.ok(saleRepository.findByCustomerIdOrderBySaleDateDesc(id));
    }

    @PostMapping
    public ApiResponse<Customer> create(@RequestBody Customer req) {
        req.setActive(true);
        return ApiResponse.ok("Customer added", customerRepository.save(req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Customer> update(@PathVariable UUID id, @RequestBody Customer req) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        if (req.getFullName() != null) c.setFullName(req.getFullName());
        if (req.getPhone() != null) c.setPhone(req.getPhone());
        if (req.getEmail() != null) c.setEmail(req.getEmail());
        if (req.getAddress() != null) c.setAddress(req.getAddress());
        if (req.getCity() != null) c.setCity(req.getCity());
        if (req.getState() != null) c.setState(req.getState());
        if (req.getGstin() != null) c.setGstin(req.getGstin());
        return ApiResponse.ok("Customer updated", customerRepository.save(c));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        c.setActive(false);
        customerRepository.save(c);
        return ApiResponse.ok("Customer deleted", null);
    }
}
