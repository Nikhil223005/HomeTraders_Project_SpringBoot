package com.example.demo.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.boot.jdbc.autoconfigure.DataSourceProperties;

import com.zaxxer.hikari.HikariDataSource;

class DataSourceConfigurationTest {

	@Test
	void convertsTidbMysqlUriToJdbcUrl() {
		assertEquals(
				"jdbc:mysql://db.example:4000/homesteader?sslMode=VERIFY_IDENTITY",
				DataSourceConfiguration.toJdbcUrl(
						"mysql://test-user:test-password@db.example:4000/homesteader?sslMode=VERIFY_IDENTITY"));
	}

	@Test
	void createsDataSourceUsingNormalizedUrl() {
		DataSourceProperties properties = new DataSourceProperties();
		properties.setUrl("db.example:4000/homesteader");

		HikariDataSource dataSource = (HikariDataSource) new DataSourceConfiguration().dataSource(properties);

		assertEquals(
				"jdbc:mysql://db.example:4000/homesteader?sslMode=VERIFY_IDENTITY",
				dataSource.getJdbcUrl());
		dataSource.close();
	}

	@Test
	void fillsTidbDefaultsWhenOnlyTheHostIsConfigured() {
		assertEquals(
				"jdbc:mysql://db.example:4000/homesteader?sslMode=VERIFY_IDENTITY",
				DataSourceConfiguration.toJdbcUrl("db.example"));
	}

	@Test
	void keepsJdbcUrlUnchanged() {
		String jdbcUrl = "jdbc:mysql://db.example:4000/homesteader";

		assertEquals(jdbcUrl, DataSourceConfiguration.toJdbcUrl(jdbcUrl));
	}

	@Test
	void rejectsUrlsThatAreNotForMysql() {
		assertThrows(IllegalStateException.class,
				() -> DataSourceConfiguration.toJdbcUrl("https://db.example/homesteader"));
	}

	@Test
	void rejectsAnEmptyUrlWithAUsefulMessage() {
		assertThrows(IllegalStateException.class,
				() -> DataSourceConfiguration.toJdbcUrl(" "));
	}
}
