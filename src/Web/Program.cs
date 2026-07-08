using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Application;
using Infrastructure;
using Web.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices(builder.Configuration);

builder.Services.AddOpenApi();

// Register all IEndpoint implementations
builder.Services.AddEndpoints(typeof(Program).Assembly);

builder.Services.AddExceptionHandler<CustomExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();

// Configure the HTTP request pipeline.
// Exception handling must sit at the top of the pipeline to catch exceptions from all downstream middleware.
app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// HTTPS redirect is a production concern. In development it breaks the SPA dev-server
// proxy: http://localhost:5211 → 307 → https://localhost:7265, which the browser then
// hits cross-origin (CORS) with an untrusted cert. Only redirect outside Development.
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

// Automatically map all endpoints
app.MapEndpoints();

app.Run();
