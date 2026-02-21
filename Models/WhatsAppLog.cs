using System;

namespace Pandit.Models
{
    public class WhatsAppLog : BaseEntity
    {
        public int? OrderId { get; set; }
        public Order Order { get; set; }

        public string ToNumber { get; set; }
        public string MessageBody { get; set; }
        public string Status { get; set; } // Sent, Failed, etc.
        public string? Sid { get; set; }
        public string? ErrorMessage { get; set; }
    }
}
