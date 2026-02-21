



using System.ComponentModel.DataAnnotations;

namespace Pandit.Models.DTOs
{
    public class CreateOrderDto
    {

        [Required]
        public int ShippingAddressId { get; set; }

        [Required]
        
        public List<CreateOrderItemDto> Items { get; set; }
    }


}





