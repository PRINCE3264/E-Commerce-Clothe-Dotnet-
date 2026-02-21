


//using Pandit.Models;
//using Pandit.Models.DTOs;
//using Pandit.Models.ViewModels;
//using Pandit.Repositories.Implementations;
//using Pandit.Repositories.Interfaces;
//using Pandit.Services.Interfaces;

//namespace Pandit.Services.Implementations;

//public class ProductReviewService : IProductReviewService
//{
//    private readonly IProductReviewRepository _reviewRepository;

//    public ProductReviewService(IProductReviewRepository reviewRepository)
//    {
//        _reviewRepository = reviewRepository;
//    }

//    public async Task AddReviewAsync(string userId, AddReviewDto dto)
//    {
//        var review = new ProductReview
//        {
//            ProductId = dto.ProductId,
//            UserId = userId,
//            Rating = dto.Rating,
//            Comment = dto.Comment,
//            IsApproved = false,
//            IsActive = true,
//            CreatedAt = DateTime.UtcNow
//        };

//        await _reviewRepository.AddReviewAsync(review);
//        await _reviewRepository.SaveChangesAsync();
//    }

//    public async Task<List<ProductReviewViewModel>> GetReviewsAsync(int productId)
//    {
//        var reviews = await _reviewRepository.GetApprovedReviewsAsync(productId);

//        return reviews.Select(r => new ProductReviewViewModel
//        {
//            Id = r.Id,
//            Rating = r.Rating,
//            Comment = r.Comment,
//            UserName = r.User.Username,
//            CreatedAt = r.CreatedAt

//        }).ToList();
//    }


//    public async Task<List<ProductReviewViewModel>> GetPendingReviewsAsync()
//    {
//        var reviews = await _reviewRepository.GetPendingReviewsAsync();

//        return reviews.Select(r => new ProductReviewViewModel
//        {
//            Id = r.Id,
//            Rating = r.Rating,
//            Comment = r.Comment,
//            UserName = r.User.UserName,
//            CreatedAt = r.CreatedAt
//        }).ToList(); // ✅ materialized list
//    }

//    public async Task ApproveReviewAsync(int reviewId)
//    {
//        var review = await _reviewRepository.GetByIdAsync(reviewId);
//        if (review == null) throw new Exception("Review not found");

//        review.IsApproved = true;
//        await _reviewRepository.SaveChangesAsync();
//    }

//    public async Task RejectReviewAsync(int reviewId)
//    {
//        var review = await _reviewRepository.GetByIdAsync(reviewId);
//        if (review == null) throw new Exception("Review not found");

//        await _reviewRepository.DeleteReviewAsync(review);
//        await _reviewRepository.SaveChangesAsync();
//    }
//}





using Pandit.Models;
using Pandit.Models.DTOs;
using Pandit.Models.ViewModels;
using Pandit.Repositories.Interfaces;
using Pandit.Services.Interfaces;

namespace Pandit.Services.Implementations;

public class ProductReviewService : IProductReviewService
{
    private readonly IProductReviewRepository _reviewRepository;

    public ProductReviewService(IProductReviewRepository reviewRepository)
    {
        _reviewRepository = reviewRepository;
    }

    // ================= ADD REVIEW =================
    public async Task AddReviewAsync(string userId, AddReviewDto dto)
    {
        var review = new ProductReview
        {
            ProductId = dto.ProductId,
            UserId = userId,
            Rating = dto.Rating,
            Comment = dto.Comment,
            IsApproved = false,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _reviewRepository.AddReviewAsync(review);
        await _reviewRepository.SaveChangesAsync();
    }

    // ================= PUBLIC: GET ALL REVIEWS =================
    public async Task<List<ProductReviewViewModel>> GetReviewsAsync(int productId)
    {
        // 🔥 FIX: GET ALL REVIEWS (NOT ONLY APPROVED)
        var reviews = await _reviewRepository.GetAllReviewsAsync(productId);

        return reviews.Select(r => new ProductReviewViewModel
        {
            Id = r.Id,
            Rating = r.Rating,
            Comment = r.Comment,
            UserName = r.User.UserName, // ✅ correct property
            CreatedAt = r.CreatedAt,
            IsApproved = r.IsApproved
        }).ToList();
    }

    // ================= ADMIN: PENDING REVIEWS =================
    public async Task<List<ProductReviewViewModel>> GetPendingReviewsAsync()
    {
        var reviews = await _reviewRepository.GetPendingReviewsAsync();

        return reviews.Select(r => new ProductReviewViewModel
        {
            Id = r.Id,
            Rating = r.Rating,
            Comment = r.Comment,
            UserName = !string.IsNullOrEmpty(r.User?.FullName) ? r.User.FullName : (r.User?.UserName ?? "Guest"), // ✅ Prioritize FullName
            ProductName = r.Product?.Name ?? "Unknown Product",
            ProductImage = r.Product?.ImageUrl, // ✅ Added Product Image
            CreatedAt = r.CreatedAt
        }).ToList();
    }

    // ================= ADMIN: APPROVE =================
    public async Task ApproveReviewAsync(int reviewId)
    {
        var review = await _reviewRepository.GetByIdAsync(reviewId);
        if (review == null) throw new Exception("Review not found");

        review.IsApproved = true;
        await _reviewRepository.SaveChangesAsync();
    }

    // ================= ADMIN: REJECT =================
    public async Task RejectReviewAsync(int reviewId)
    {
        var review = await _reviewRepository.GetByIdAsync(reviewId);
        if (review == null) throw new Exception("Review not found");

        await _reviewRepository.DeleteReviewAsync(review);
        await _reviewRepository.SaveChangesAsync();
    }
}
