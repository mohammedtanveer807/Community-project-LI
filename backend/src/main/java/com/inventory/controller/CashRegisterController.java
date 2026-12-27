package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.CashRegister;
import com.inventory.entity.User;
import com.inventory.exception.BusinessException;
import com.inventory.repository.CashRegisterRepository;
import com.inventory.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/register")
@RequiredArgsConstructor
public class CashRegisterController {

    private final CashRegisterRepository registerRepository;
    private final UserRepository userRepository;

    public record OpenRequest(BigDecimal openingCash, String notes) {}
    public record ExpenseRequest(BigDecimal amount, String notes) {}
    public record CloseRequest(BigDecimal actualCash, String notes) {}

    @GetMapping("/current")
    public ApiResponse<CashRegister> current() {
        return ApiResponse.ok(registerRepository.findFirstByStatusOrderByOpenedAtDesc("OPEN").orElse(null));
    }

    @GetMapping("/history")
    public ApiResponse<List<CashRegister>> history() {
        return ApiResponse.ok(registerRepository.findAllByOrderByOpenedAtDesc());
    }

    @PostMapping("/open")
    public ApiResponse<CashRegister> open(@RequestBody OpenRequest req, Authentication auth) {
        if (registerRepository.findFirstByStatusOrderByOpenedAtDesc("OPEN").isPresent()) {
            throw new BusinessException("A cash register shift is already open.");
        }
        User actor = userRepository.findByEmail(auth.getName()).orElse(null);
        BigDecimal opening = req.openingCash() != null ? req.openingCash().max(BigDecimal.ZERO) : BigDecimal.ZERO;
        CashRegister reg = CashRegister.builder()
                .cashier(actor)
                .cashierName(actor != null ? actor.getFullName() : auth.getName())
                .openingCash(opening)
                .expectedCash(opening)
                .status("OPEN")
                .notes(req.notes())
                .openedAt(Instant.now())
                .build();
        return ApiResponse.ok("Cash register opened", registerRepository.save(reg));
    }

    @PostMapping("/expense")
    public ApiResponse<CashRegister> addExpense(@RequestBody ExpenseRequest req) {
        CashRegister reg = registerRepository.findFirstByStatusOrderByOpenedAtDesc("OPEN")
                .orElseThrow(() -> new BusinessException("No open cash register shift found."));
        BigDecimal amt = req.amount() != null ? req.amount().max(BigDecimal.ZERO) : BigDecimal.ZERO;
        reg.setCashExpenses(reg.getCashExpenses().add(amt));
        reg.setExpectedCash(reg.getOpeningCash().add(reg.getCashSales()).subtract(reg.getCashExpenses()).subtract(reg.getCashRefunds()));
        if (req.notes() != null && !req.notes().isBlank()) {
            reg.setNotes((reg.getNotes() == null ? "" : reg.getNotes() + " | ") + "Expense: " + req.notes());
        }
        return ApiResponse.ok("Expense recorded", registerRepository.save(reg));
    }

    @PostMapping("/close")
    public ApiResponse<CashRegister> close(@RequestBody CloseRequest req) {
        CashRegister reg = registerRepository.findFirstByStatusOrderByOpenedAtDesc("OPEN")
                .orElseThrow(() -> new BusinessException("No open cash register shift found."));
        BigDecimal actual = req.actualCash() != null ? req.actualCash().max(BigDecimal.ZERO) : BigDecimal.ZERO;
        reg.setActualCash(actual);
        reg.setCashDifference(actual.subtract(reg.getExpectedCash()));
        reg.setClosingBalance(actual);
        reg.setStatus("CLOSED");
        reg.setClosedAt(Instant.now());
        if (req.notes() != null) reg.setNotes(req.notes());
        return ApiResponse.ok("Shift closed successfully", registerRepository.save(reg));
    }
}
