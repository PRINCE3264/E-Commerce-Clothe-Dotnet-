
using Pandit.Models;

namespace Pandit.Repository.Interfaces
{
    public interface IPaymentRepository
    {
        Task<Payment> GetByOrderIdAsync(int orderId);
        Task<List<Payment>> GetAllAsync();
        Task<List<Payment>> GetByUserIdAsync(string userId);
        Task AddPaymentAsync(Payment payment);
        Task SaveChangesAsync();
    }
}