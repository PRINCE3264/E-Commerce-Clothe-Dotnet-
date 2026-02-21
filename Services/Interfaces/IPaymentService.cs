
using Pandit.Models.DTOs;
using Pandit.Models.ViewModels;

namespace Pandit.Services.Interfaces;

//public interface IPaymentService
//{
//    // USER
//    Task<RazorpayOrderResponseDto> CreateOrderAsync(string userId, int orderId);
//    Task<PaymentViewModel> VerifyPaymentAsync(RazorpayVerifyDto dto);

//    // ADMIN
//    Task<List<PaymentViewModel>> GetAllPaymentsAsync();
//}


public interface IPaymentService
{
    Task<RazorpayOrderResponseDto?> CreateOrderAsync(string userId, int orderId);
    Task<PaymentViewModel> VerifyPaymentAsync(RazorpayVerifyDto dto);
    Task<List<PaymentViewModel>> GetAllPaymentsAsync();
    Task<List<PaymentViewModel>> GetUserPaymentsAsync(string userId);
    Task<PaymentViewModel?> GetPaymentByOrderIdAsync(int orderId, string? userId = null); // Add this
}