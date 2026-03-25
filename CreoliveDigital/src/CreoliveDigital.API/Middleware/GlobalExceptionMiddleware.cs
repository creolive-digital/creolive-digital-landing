using System.Net;
using System.Text.Json;
using CreoliveDigital.Application.Common;
using CreoliveDigital.Domain.Exceptions;

namespace CreoliveDigital.API.Middleware;

public class GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    };

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";

        var (statusCode, message, errors) = exception switch
        {
            NotFoundException nfe =>
                (HttpStatusCode.NotFound, nfe.Message, (IEnumerable<string>?)null),

            Domain.Exceptions.ValidationException ve =>
                (HttpStatusCode.UnprocessableEntity, ve.Message, ve.Errors),

            UnauthorizedException ue =>
                (HttpStatusCode.Unauthorized, ue.Message, null),

            _ => (HttpStatusCode.InternalServerError, "An unexpected error occurred.", null),
        };

        context.Response.StatusCode = (int)statusCode;

        var response = ApiResponse<object>.Fail(message, errors);
        await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
    }
}
