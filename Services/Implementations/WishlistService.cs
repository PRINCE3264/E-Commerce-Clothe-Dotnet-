using System.Collections.Generic;
using Pandit.Models;
using Pandit.Repository.Interfaces;
using Pandit.Services.Interfaces;

namespace Pandit.Services.Implementations
{
    public class WishlistService : IWishlistService
    {
        private readonly IWishlistRepository _wishlistRepository;

        public WishlistService(IWishlistRepository wishlistRepository)
        {
            _wishlistRepository = wishlistRepository;
        }

        public async Task<List<WishlistItem>> GetUserWishlistAsync(string userId)
        {
            return await _wishlistRepository.GetUserWishlistAsync(userId);
        }

        public async Task<bool> AddToWishlistAsync(string userId, int productId)
        {
            var existing = await _wishlistRepository.GetWishlistItemAsync(userId, productId);
            if (existing != null) return false; // Already exists

            var item = new WishlistItem
            {
                UserId = userId,
                ProductId = productId
            };

            await _wishlistRepository.AddAsync(item);
            return true;
        }

        public async Task<bool> RemoveFromWishlistAsync(string userId, int productId)
        {
            var item = await _wishlistRepository.GetWishlistItemAsync(userId, productId);
            if (item == null) return false;

            await _wishlistRepository.RemoveAsync(item);
            return true;
        }

        public async Task<bool> ToggleWishlistAsync(string userId, int productId)
        {
            var existing = await _wishlistRepository.GetWishlistItemAsync(userId, productId);
            if (existing != null)
            {
                await _wishlistRepository.RemoveAsync(existing);
                return false; // Removed
            }
            else
            {
                var item = new WishlistItem
                {
                    UserId = userId,
                    ProductId = productId
                };
                await _wishlistRepository.AddAsync(item);
                return true; // Added
            }
        }

        public async Task ClearWishlistAsync(string userId)
        {
            await _wishlistRepository.ClearWishlistAsync(userId);
        }
    }
}
