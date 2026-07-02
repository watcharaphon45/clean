using System;
using System.Collections.Generic;
using System.Linq;

namespace Application.Common.Exceptions;

public class ValidationException : Exception
{
    public ValidationException() : base("One or more validation failures have occurred.")
    {
        Errors = new Dictionary<string, string[]>();
    }

    public ValidationException(IEnumerable<FluentValidation.Results.ValidationFailure> failures) : this()
    {
        Errors = failures
            .GroupBy(e => e.PropertyName, e => e.ErrorMessage)
            .ToDictionary(failureGroup => failureGroup.Key, failureGroup => failureGroup.ToArray());
    }

    public ValidationException(IEnumerable<KeyValuePair<string, string[]>> failures) : this()
    {
        Errors = failures.ToDictionary(f => f.Key, f => f.Value);
    }

    public IDictionary<string, string[]> Errors { get; }
}
