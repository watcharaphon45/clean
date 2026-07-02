using System.Threading.Tasks;
using Application.Features.Products.Commands.CreateProduct;
using MediatR;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Routing;
using Web.Infrastructure;

namespace Web.Endpoints;

public class Products : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/api/products", CreateProduct)
            .WithName("CreateProduct")
            .WithTags("Products");
    }

    private static async Task<IResult> CreateProduct(ISender sender, [FromBody] CreateProductCommand command)
    {
        var id = await sender.Send(command);
        return Results.Created($"/api/products/{id}", id);
    }
}
