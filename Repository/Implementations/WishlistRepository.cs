using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Repository.Interfaces;

namespace Pandit.Repository.Implementations
{
    public class WishlistRepository : IWishlistRepository
    {
        private readonly ApplicationDbContext _context;

        public WishlistRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<WishlistItem>> GetUserWishlistAsync(string userId)
        {
            return await _context.WishlistItems
                .Include(w => w.Product)
                    .ThenInclude(p => p.Category)
                .Where(w => w.UserId == userId)
                .OrderByDescending(w => w.CreatedAt)
                .ToListAsync();
        }

        public async Task<WishlistItem?> GetWishlistItemAsync(string userId, int productId)
        {
            return await _context.WishlistItems
                .FirstOrDefaultAsync(w => w.UserId == userId && w.ProductId == productId);
        }

        public async Task AddAsync(WishlistItem wishlistItem)
        {
            await _context.WishlistItems.AddAsync(wishlistItem);
            await _context.SaveChangesAsync();
        }

        public async Task RemoveAsync(WishlistItem wishlistItem)
        {
            _context.WishlistItems.Remove(wishlistItem);
            await _context.SaveChangesAsync();
        }

        public async Task ClearWishlistAsync(string userId)
        {
            var items = _context.WishlistItems.Where(w => w.UserId == userId);
            _context.WishlistItems.RemoveRange(items);
            await _context.SaveChangesAsync();
        }
    }
}
