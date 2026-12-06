
<script setup lang="ts">
	if (await login()) {
		await refreshNuxtData()
	} else {
		//Once SSO is implimented, this function
		//might change to redirect back to the SSO
		//page to show no difference between
		//an incorrect log in and a deactivated admin
		await navigateTo('/')
	}
</script>

<template>
	<div>
		<h1>Hey Admins, login here!</h1>
	</div>
</template>
