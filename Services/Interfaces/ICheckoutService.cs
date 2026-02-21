//using Pandit.Models.DTOs;
//public interface ICheckoutService
//{
//    Task<CheckoutSummaryDto> GetCheckoutSummaryAsync(string userId);
//    Task SaveAddressAsync(string? userId, AddressDto shippingAddress);
//}


using Pandit.Models.DTOs;
using Pandit.Models.ViewModels;

namespace Pandit.Services.Interfaces;

public interface ICheckoutService
{
    //Task CompleteCheckoutAsync(string userId, CheckoutCompleteDto dto);
    Task<CheckoutSummaryDto> GetCheckoutSummaryAsync(string userId);
    Task<OrderResultDto> CompleteCheckoutAsync(string userId, CheckoutCompleteDto dto);
    Task SaveAddressAsync(string? userId, AddressDto shippingAddress);
}
