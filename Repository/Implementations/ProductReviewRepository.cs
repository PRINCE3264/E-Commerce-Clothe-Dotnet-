
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Repositories.Interfaces;

namespace Pandit.Repositories.Implementations;

public class ProductReviewRepository : IProductReviewRepository
{
    private readonly ApplicationDbContext _context;

    public ProductReviewRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task AddReviewAsync(ProductReview review)
    {
        await _context.ProductReviews.AddAsync(review);
    }

    public async Task<List<ProductReview>> GetApprovedReviewsAsync(int productId)
    {
        return await _context.ProductReviews
            .Include(r => r.User)
            .Where(r => r.ProductId == productId && r.IsApproved)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }
    public async Task<List<ProductReview>> GetAllReviewsAsync(int productId)
    {
        return await _context.ProductReviews
            .Include(r => r.User)
            .Where(r => r.ProductId == productId && r.IsActive)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }

    public async Task<List<ProductReview>> GetPendingReviewsAsync()
    {
        return await _context.ProductReviews
            .Include(r => r.User)
            .Include(r => r.Product) // ✅ Include Product
            .Where(r => !r.IsApproved)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }

    public async Task<ProductReview?> GetByIdAsync(int reviewId)
    {
        return await _context.ProductReviews.FindAsync(reviewId);
    }

    public async Task DeleteReviewAsync(ProductReview review)
    {
        _context.ProductReviews.Remove(review);
        await Task.CompletedTask;
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}
