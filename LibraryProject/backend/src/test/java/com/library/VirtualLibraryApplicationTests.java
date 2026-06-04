package com.library;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
    "spring.data.mongodb.uri=mongodb://localhost:27017/virtual_library_test",
    "spring.data.mongodb.database=virtual_library_test",
    "spring.data.redis.host=localhost",
    "spring.data.redis.port=6379",
    "spring.mail.host=localhost",
    "spring.mail.port=1025"
})
class VirtualLibraryApplicationTests {

	@Test
	void contextLoads() {
	}

}
