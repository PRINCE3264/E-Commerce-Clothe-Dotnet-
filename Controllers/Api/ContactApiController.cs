using Microsoft.AspNetCore.Mvc;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;
using System.Threading.Tasks;

namespace Pandit.Controllers.Api
{
    [Route("api/contact")]
    [ApiController]
    public class ContactApiController : ControllerBase
    {
        private readonly IContactService _contactService;

        public ContactApiController(IContactService contactService)
        {
            _contactService = contactService;
        }

        [HttpPost]
        public async Task<IActionResult> Submit([FromBody] ContactMessageDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new { success = false, message = "Invalid data provided." });
            }

            var result = await _contactService.SubmitMessageAsync(dto);
            if (result)
            {
                return Ok(new { success = true, message = "Message sent successfully! We will get back to you soon." });
            }

            return StatusCode(500, new { success = false, message = "An error occurred while sending your message. Please try again later." });
        }
    }
}
