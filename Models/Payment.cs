// using Pandit.Models;

// namespace Pandit.Models
// {
//     public class Payment : BaseEntity
//     {
//         public int OrderId { get; set; }
//         public Order Order { get; set; }
//         public string PaymentMethod { get; set; } = string.Empty;
//         public string TransactionId { get; set; } = string.Empty;
//         public string PaymentStatus { get; set; } = string.Empty;
//         public decimal Amount { get; set; }
//     }
// }


using Pandit.Models;

namespace Pandit.Models
{
    public class Payment : BaseEntity
    {
        public int OrderId { get; set; }
        public Order Order { get; set; }

        // Payment Mode
        public string PaymentMethod { get; set; } = string.Empty; 
        // Example: Online, COD, UPI, Card, NetBanking

        // Gateway Details
        public string? RazorpayOrderId { get; set; }
        public string? RazorpayPaymentId { get; set; }

        // Transaction Info
        public string TransactionId { get; set; } = string.Empty;

        // Status Tracking
        public string PaymentStatus { get; set; } = "Pending";
        // Pending, Success, Failed, Refunded

        // Amount Details
        public decimal Amount { get; set; }

        // Extra Professional Fields
        public DateTime PaymentDate { get; set; } = DateTime.Now;
        public string Currency { get; set; } = "INR";
    }
}
