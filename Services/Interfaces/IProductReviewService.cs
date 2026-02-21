//using Pandit.Models.DTOs;
//using Pandit.Models.ViewModels;

//namespace Pandit.Services.Interfaces;

//public interface IProductReviewService
//{
//    Task AddReviewAsync(string userId, AddReviewDto dto);
//    Task<List<ProductReviewViewModel>> GetReviewsAsync(int productId);

//    // Admin
//    Task<List<ProductReviewViewModel>> GetPendingReviewsAsync();
//    Task ApproveReviewAsync(int reviewId);
//    Task RejectReviewAsync(int reviewId);
//}



using Pandit.Models.DTOs;
using Pandit.Models.ViewModels;

namespace Pandit.Services.Interfaces;

public interface IProductReviewService
{
    // USER
    Task AddReviewAsync(string userId, AddReviewDto dto);

    // ✅ PUBLIC – ALL reviews (approved + pending)
    Task<List<ProductReviewViewModel>> GetReviewsAsync(int productId);

    // ADMIN
    Task<List<ProductReviewViewModel>> GetPendingReviewsAsync();
    Task ApproveReviewAsync(int reviewId);
    Task RejectReviewAsync(int reviewId);
}
