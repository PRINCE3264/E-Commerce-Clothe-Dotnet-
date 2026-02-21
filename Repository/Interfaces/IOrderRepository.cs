//using Pandit.Models;

//namespace Pandit.Repository.Interfaces
//{
//    public interface IOrderRepository
//    {
//        Task AddAsync(Order order);
//        Task<List<Order>> GetUserOrdersAsync(string userId);
//        Task<List<Order>> GetAllAsync();
//        Task<Order?> GetByIdAsync(int id);
//        Task SaveAsync();
//        Task UpdateAsync(Order order);
//    }

//}


using System.Collections.Generic;
using System.Threading.Tasks;
using Pandit.Models;

namespace Pandit.Repository.Interfaces
{
    public interface IOrderRepository
    {
        Task<List<Order>> GetAllAsync();
        Task<List<Order>> GetUserOrdersAsync(string userId);
        Task<Order?> GetByIdAsync(int id);
        Task AddAsync(Order order);
        Task UpdateAsync(Order order);
        Task<IEnumerable<Payment>> GetAllPaymentsAsync();
        // Add other methods as needed
    }
}