// This file's only job is to store rules
export const rules = {
	username: {
		minLength: 3,
		maxLength: 16,
		required: true,
	},

	phone: {
		minLength: 10,
		maxLength: 10,
		required: true,
	},

	email: {
		
	},

	password1: {
		minLength: 8,
		maxLength: 32,
		required: true,
	},

	password2: {
		minLength: 8,
		maxLength: 32,
		required: true,
	}
}

export const settings = {
	debounceDelay: 3000
}