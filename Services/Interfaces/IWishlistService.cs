using System.Collections.Generic;
using Pandit.Models;

namespace Pandit.Services.Interfaces
{
    public interface IWishlistService
    {
        Task<List<WishlistItem>> GetUserWishlistAsync(string userId);
        Task<bool> AddToWishlistAsync(string userId, int productId);
        Task<bool> RemoveFromWishlistAsync(string userId, int productId);
        Task<bool> ToggleWishlistAsync(string userId, int productId);
        Task ClearWishlistAsync(string userId);
    }
}
