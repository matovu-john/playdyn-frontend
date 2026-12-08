//This file is responsible checking if a field is required, meets the min length, doesn't exceed the max length and also if it doesn't contain forbidden symbols.
export function validateMinimumLength(value, minLength){
	return value.length <= minLength;
}