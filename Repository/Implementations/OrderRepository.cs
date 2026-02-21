

using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Repository.Interfaces;

namespace Pandit.Repository.Implementations
{
    public class OrderRepository : IOrderRepository
    {
        private readonly ApplicationDbContext _context;

        public OrderRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        // Keep this regular implementation
        public async Task<List<Order>> GetAllAsync()
        {
            return await _context.Orders
                .Include(o => o.User)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.ShippingAddress)
                .Include(o => o.Payment)
                .OrderByDescending(o => o.CreatedAt)
                .ToListAsync();
        }

        public async Task AddAsync(Order order)
        {
            _context.Orders.Add(order);
            await SaveAsync();
        }

        // Keep this regular implementation
        public async Task<List<Order>> GetUserOrdersAsync(string userId)
        {
            return await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(i => i.Product)
                .Where(o => o.UserId == userId)
                .ToListAsync();
        }

        // Keep this regular implementation
        public async Task<Order?> GetByIdAsync(int id)
        {
            return await _context.Orders
                .Include(o => o.User)
                    .ThenInclude(u => u.Profile) // ✅ FIX: Include Profile for Phone number
                .Include(o => o.OrderItems)
                    .ThenInclude(i => i.Product)
                .Include(o => o.ShippingAddress)
                .Include(o => o.Payment)
                .FirstOrDefaultAsync(o => o.Id == id);
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }

        // Add UpdateAsync implementation
        public async Task UpdateAsync(Order order)
        {
            _context.Orders.Update(order);
            await SaveAsync();
        }

        public Task<IEnumerable<Payment>> GetAllPaymentsAsync()
        {
            throw new NotImplementedException();
        }

        // REMOVE THESE - they're causing the NotImplementedException:
        // Task<List<Order>> IOrderRepository.GetUserOrdersAsync(string userId)
        // {
        //     throw new NotImplementedException();
        // }
        //
        // Task<List<Order>> IOrderRepository.GetAllAsync()
        // {
        //     throw new NotImplementedException();
        // }
        //
        // Task<Order?> IOrderRepository.GetByIdAsync(int id)
        // {
        //     throw new NotImplementedException();
        // }
    }
}