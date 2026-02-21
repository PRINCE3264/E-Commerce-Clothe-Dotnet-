
namespace Pandit.Models.DTOs;

public class AddReviewDto
{
    public int ProductId { get; set; }
    public int Rating { get; set; }   // 1–5
    public string Comment { get; set; }
}
