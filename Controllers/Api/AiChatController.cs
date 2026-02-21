using Microsoft.AspNetCore.Mvc;
using Pandit.Services.Interfaces;

namespace Pandit.Controllers.Api;

[Route("api/chat")]
[ApiController]
public class AiChatController : ControllerBase
{
    private readonly IOpenAiService _openAiService;

    public AiChatController(IOpenAiService openAiService)
    {
        _openAiService = openAiService;
    }

    [HttpPost("message")]
    public async Task<IActionResult> SendMessage([FromBody] ChatRequest request)
    {
        if (string.IsNullOrWhiteSpace(request?.Message))
        {
            return BadRequest("Message cannot be empty.");
        }

        var response = await _openAiService.GetChatCompletionAsync(request.Message);
        return Ok(new { response });
    }
}

public class ChatRequest
{
    public string Message { get; set; }
}
