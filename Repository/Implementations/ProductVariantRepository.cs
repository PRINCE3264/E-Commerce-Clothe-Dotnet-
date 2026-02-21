using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Repository.Interfaces;

namespace Pandit.Repository.Implementations
{
    public class ProductVariantRepository : IProductVariantRepository
    {
        private readonly ApplicationDbContext _context;

        public ProductVariantRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<ProductVariant>> GetAllByProductIdAsync(int productId)
        {
            return await _context.ProductVariants
                .Where(v => v.ProductId == productId)
                .ToListAsync();
        }

        public async Task<ProductVariant?> GetByIdAsync(int id)
        {
            return await _context.ProductVariants
                .FirstOrDefaultAsync(v => v.Id == id);
        }

        public async Task AddAsync(ProductVariant variant)
        {
            await _context.ProductVariants.AddAsync(variant);
        }

        public Task UpdateAsync(ProductVariant variant)
        {
            _context.ProductVariants.Update(variant);
            return Task.CompletedTask;
        }

        public Task DeleteAsync(ProductVariant variant)
        {
            _context.ProductVariants.Remove(variant);
            return Task.CompletedTask;
        }

        public async Task SaveAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
