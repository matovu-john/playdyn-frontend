/* This is the main javascript file. Its main join is to find all field elements in html,
visit each field, grab the input and the message elements from the field and lastly attach evaent listeners to each field.
*/

// Import files.
import {rules} from '/config.js';
import {validateMinimumLength} from '/validation.js';

// 1. Grab all fields from the html.
const fields = document.querySelectorAll('.field');
//This fields variable stores a NodeList that contains all the elements from our html with the className field.

// 2. Loop through the NodeList to grab elements we need.
for (const field of fields){
	// 3. grab fields individually and store them in an object so that we can access them later using dot notation.
	const fieldElements = {
		input: field.querySelector('input'),
		message: field.querySelector('p'),
		timer: null,
	}

	console.log(`created an object for  ${fieldElements.input.name} `)
	console.log(fieldElements)
	
	fieldElements.input.addEventListener('input', ()=>{
		const value = fieldElements.input.value;
		const fieldName = fieldElements.input.name;

		const fieldRules = rules[fieldName];
		
	});
}