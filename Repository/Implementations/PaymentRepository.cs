
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Repositories.Interfaces;
using Pandit.Repository.Interfaces;

namespace Pandit.Repositories.Implementations;

public class PaymentRepository : IPaymentRepository
{
    private readonly ApplicationDbContext _context;

    public PaymentRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task AddPaymentAsync(Payment payment)
    {
        await _context.Payments.AddAsync(payment);
    }

    public Task AddPaymentAsync(Razorpay.Api.Payment payment)
    {
        throw new NotImplementedException();
    }

    public async Task<List<Payment>> GetAllAsync()
    {
        return await _context.Payments
            .Include(p => p.Order)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
    }

    public async Task<List<Payment>> GetByUserIdAsync(string userId)
    {
        if (string.IsNullOrEmpty(userId)) return new List<Payment>();

        return await _context.Payments
            .Include(p => p.Order)
            .Where(p => p.Order != null && p.Order.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
    }


    public async Task<Payment?> GetByOrderIdAsync(int orderId)
    {
        return await _context.Payments
            .Include(p => p.Order)
            .FirstOrDefaultAsync(p => p.OrderId == orderId);
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}
