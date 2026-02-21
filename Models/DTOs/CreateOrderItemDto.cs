using System.ComponentModel.DataAnnotations;

namespace Pandit.Models.DTOs
{

    public class CreateOrderItemDto
    {

        [Required]
        public int ProductId { get; set; }

        [Required]
        public int Quantity { get; set; }
    }
}
