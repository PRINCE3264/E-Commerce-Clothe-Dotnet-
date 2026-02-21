
//using Pandit.Models.DTOs;

//public interface IOrderService
//{
//    Task<OrderDto> CreateOrderAsync(string userId, CreateOrderDto dto);
//    Task<List<OrderDto>> GetUserOrdersAsync(string userId);
//    Task<OrderDto?> GetOrderDetailsAsync(int orderId, string userId);
//    Task CancelOrderAsync(int orderId, string userId);
//}



using Pandit.Models.DTOs;

namespace Pandit.Services.Interfaces
{
    public interface IOrderService
    {
        Task<OrderResponseDto> CreateOrderAsync(string userId, CreateOrderDto dto);
        Task<List<OrderResponseDto>> GetUserOrdersAsync(string userId);
        Task<OrderResponseDto?> GetOrderDetailsAsync(int id, string userId);
        Task CancelOrderAsync(int id, string userId);
        Task<bool> ResendWhatsAppAsync(int orderId, string userId);
        Task<bool> UpdateOrderStatusAsync(int orderId, string status);
    }
}
