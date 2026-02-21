using System.Collections.Generic;
using Pandit.Models;

namespace Pandit.Repository.Interfaces
{
    public interface IWishlistRepository
    {
        Task<List<WishlistItem>> GetUserWishlistAsync(string userId);
        Task<WishlistItem?> GetWishlistItemAsync(string userId, int productId);
        Task AddAsync(WishlistItem wishlistItem);
        Task RemoveAsync(WishlistItem wishlistItem);
        Task ClearWishlistAsync(string userId);
    }
}
