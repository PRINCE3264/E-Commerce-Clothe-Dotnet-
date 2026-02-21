



using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Services.Interfaces;

namespace Pandit.Services.Implementations
{
    public class ProductService : IProductService
    {
        private readonly ApplicationDbContext _context;

        public ProductService(ApplicationDbContext context)
        {
            _context = context;
        }

        // ================= GET ALL PRODUCTS =================
        public async Task<List<Product>> GetAllAsync()
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Variants) // ✅ Include Variants
                .ToListAsync();
        }

        // ================= GET PRODUCT BY ID =================
        public async Task<Product?> GetByIdAsync(int id)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Variants) // ✅ Include Variants
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        // ================= CREATE PRODUCT =================
        public async Task CreateAsync(Product product)
        {
            _context.Products.Add(product);
            await _context.SaveChangesAsync();
        }

        // ================= UPDATE PRODUCT =================
        public async Task UpdateAsync(Product product)
        {
            var trackedEntity = _context.Set<Product>().Local.FirstOrDefault(p => p.Id == product.Id);
            if (trackedEntity != null && trackedEntity != product)
            {
                _context.Entry(trackedEntity).State = EntityState.Detached;
            }

            if (trackedEntity == product)
            {
                // Already tracked, just save changes
                await _context.SaveChangesAsync();
            }
            else
            {
                _context.Products.Update(product);
                await _context.SaveChangesAsync();
            }
        }

        // ================= DELETE PRODUCT =================
        //public async Task DeleteAsync(int id)
        //{
        //    var product = await _context.Products.FindAsync(id);
        //    if (product == null)
        //        return;

        //    _context.Products.Remove(product);
        //    await _context.SaveChangesAsync();
        //}

        public async Task DeleteAsync(int id)
        {
            // 1. Delete order items (VERY DANGEROUS)
            var orderItems = _context.OrderItems
                .Where(o => o.ProductId == id);
            _context.OrderItems.RemoveRange(orderItems);

            // 2. Delete cart items
            var cartItems = _context.CartItems
                .Where(c => c.ProductId == id);
            _context.CartItems.RemoveRange(cartItems);

            // 3. Delete product
            var product = await _context.Products.FindAsync(id);
            if (product == null)
                throw new Exception("Product not found");

            _context.Products.Remove(product);

            await _context.SaveChangesAsync();
        }


        //public Task SoftDeleteAsync(int id)
        //{
        //    throw new NotImplementedException();
        //}
        public async Task SoftDeleteAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                throw new Exception("Product not found");

            product.IsActive = false;

            await _context.SaveChangesAsync();
        }

        public Task GetProductDetails(int id)
        {
            throw new NotImplementedException();
        }
    }
}
