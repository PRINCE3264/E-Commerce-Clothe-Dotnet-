



//// Services/Interfaces/ICartService.cs
//using Pandit.Models.DTOs;
//using Pandit.Models.ViewModels;


//namespace Pandit.Services.Interfaces;

//public interface ICartService
//{
//    Task<CartResponseViewModel> GetCartAsync(string userId);
//    Task<CartOperationResponseViewModel> AddToCartAsync(string userId, AddToCartDto addToCartDto);
//    Task<CartOperationResponseViewModel> UpdateCartItemAsync(string userId, UpdateCartItemDto updateCartDto);
//    Task<CartOperationResponseViewModel> RemoveCartItemAsync(string userId, int cartItemId);
//    Task<CartOperationResponseViewModel> ClearCartAsync(string userId);
//    Task<int> GetCartItemsCountAsync(string userId);
//    Task<decimal> GetCartTotalAsync(string userId);
//}



// Services/Interfaces/ICartService.cs
using Pandit.Models.DTOs;
using Pandit.Models.ViewModels;

namespace Pandit.Services.Interfaces;

public interface ICartService
{
    Task<CartResponseViewModel> GetCartAsync(string userId);
    Task<CartOperationResponseViewModel> AddToCartAsync(string userId, AddToCartDto addToCartDto);
    Task<CartOperationResponseViewModel> UpdateCartItemAsync(string userId, UpdateCartItemDto updateCartDto);
    Task<CartOperationResponseViewModel> RemoveCartItemAsync(string userId, int cartItemId);
    Task<CartOperationResponseViewModel> ClearCartAsync(string userId);
    Task<int> GetCartItemsCountAsync(string userId);
    Task<decimal> GetCartTotalAsync(string userId);
}