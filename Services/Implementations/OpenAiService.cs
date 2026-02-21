using Newtonsoft.Json;
using System.Text;
using Pandit.Services.Interfaces;
using Pandit.Models;
using Pandit.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Pandit.Services.Implementations;

public class OpenAiService : IOpenAiService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly IServiceScopeFactory _scopeFactory;

    public OpenAiService(HttpClient httpClient, IConfiguration configuration, IServiceScopeFactory scopeFactory)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _scopeFactory = scopeFactory;
    }

    public async Task<string> GetChatCompletionAsync(string userMessage)
    {
        var apiKey = _configuration["OpenAi:ApiKey"];
        
        if (string.IsNullOrEmpty(apiKey))
        {
            return "Reference Code 001: OpenAI Service Error. API Key is missing.";
        }

        // Fetch Product Context
        string productContext = await GetProductContextAsync();
        
        var systemPrompt = $"You are a helpful and stylish virtual assistant for Pandit Fashion, a premium clothing boutique. " +
                           $"You have access to the current inventory below. Use this information to recommend specific products with their prices. " +
                           $"If asked about products not in this list, politely say you don't have them in stock right now. " +
                           $"Keep your tone polite, professional, and slightly sophisticated.\n\n" +
                           $"Current Inventory:\n{productContext}";

        var requestBody = new
        {
            model = "gpt-3.5-turbo",
            messages = new[]
            {
                new { role = "system", content = systemPrompt },
                new { role = "user", content = userMessage }
            },
            max_tokens = 300,
            temperature = 0.7
        };

        var json = JsonConvert.SerializeObject(requestBody);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        _httpClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);

        try 
        {
            var response = await _httpClient.PostAsync("https://api.openai.com/v1/chat/completions", content);

            if (response.IsSuccessStatusCode)
            {
                var responseString = await response.Content.ReadAsStringAsync();
                dynamic result = JsonConvert.DeserializeObject(responseString);
                return result.choices[0].message.content;
            }
            else
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                // Check if this is a quota issue
                if (response.StatusCode == System.Net.HttpStatusCode.PaymentRequired || errorContent.Contains("insufficient_quota")) // 402 Payment Required or 429 Too Many Requests
                {
                     return "I'm currently overwhelmed with fashion requests! Note to admin: Please check OpenAI billing details.";
                }

                 return $"I apologize, I'm having trouble connecting to my fashion database right now. (Error: {response.StatusCode})";
            }
        }
        catch (Exception ex)
        {
            return $"I apologize, something went wrong while processing your request. Please try again later. (Error: {ex.Message})";
        }
    }

    private async Task<string> GetProductContextAsync()
    {
        try
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                var products = await context.Products
                    .Where(p => p.StockQuantity > 0) // Only in-stock
                    .OrderByDescending(p => p.IsFeatured)
                    .ThenByDescending(p => p.Id)
                    .Take(15)
                    .ToListAsync();
                
                if (!products.Any()) return "No products available.";

                var sb = new StringBuilder();
                foreach (var p in products)
                {
                    sb.AppendLine($"- {p.Name} (${p.Price}): {p.Description} [Colors: {p.Colors}, Sizes: {p.Sizes}]");
                }
                return sb.ToString();
            }
        }
        catch
        {
            return "Product data unavailable.";
        }
    }
}
