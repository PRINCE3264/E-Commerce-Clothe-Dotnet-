namespace Pandit.Models.ViewModels;

public class ProductReviewViewModel
{
    internal bool IsApproved;

    public int Id { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; }
    public string UserName { get; set; }
    public string ProductName { get; set; } // ✅ Added for Admin Dashboard
    public string ProductImage { get; set; } // ✅ Added for Admin Dashboard
    public DateTime CreatedAt { get; set; }
}
