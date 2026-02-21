using Pandit.Models;

namespace Pandit.Repositories.Interfaces;

public interface IProductReviewRepository
{
    Task AddReviewAsync(ProductReview review);
    Task<List<ProductReview>> GetApprovedReviewsAsync(int productId);

    Task<List<ProductReview>> GetAllReviewsAsync(int productId);

    Task<List<ProductReview>> GetPendingReviewsAsync();
    Task<ProductReview?> GetByIdAsync(int reviewId);
    Task DeleteReviewAsync(ProductReview review);
    Task SaveChangesAsync();
    //Task<IEnumerable<object>> GetAllReviewsAsync(int productId);
}
