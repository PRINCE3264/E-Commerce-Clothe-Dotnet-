namespace Pandit.Services.Interfaces;

public interface IOpenAiService
{
    Task<string> GetChatCompletionAsync(string userMessage);
}
